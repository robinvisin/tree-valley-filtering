import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpRequest, HttpParams, HttpParameterCodec } from '@angular/common/http';
// import { Headers, RequestOptions, URLSearchParams, Http, RequestMethod, Request } from '@angular/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class ConnectionService {
	headers: any = false;
	constructor(
		private client: HttpClient,
		// private http: Http,
	) {
		this.headers = new HttpHeaders()
			.set('Content-Type', 'application/json');
	}


	get(url): Observable<any> {
		return this.client.get(url, {
			observe: 'response',
			headers: this.headers
		}).pipe(
			map(response => {
				// Add etag to the response object if it exists
				const etag = response.headers.get('ETag');
				const body = response.body;

				if (etag && body) {
					// Preserve arrays — spreading `{...arr, __etag}` turns them into objects
					// and breaks downstream `.filter()` / `.map()` calls
					if (Array.isArray(body)) {
						Object.defineProperty(body, '__etag', { value: etag, enumerable: false, configurable: true });
						return body;
					}
					return { ...body, __etag: etag };
				}

				return body;
			})
		);
	}

	getContent(url): Observable<any> {
		return this.client.get(url, { responseType: 'text' });
	}

	post(url, query, file?): Observable<any> {
		if (file) {
			let formData = new FormData();
			formData = this.parseQuery(formData, query, []);
			formData.append('file', file);
			return this.client.post(url, formData, this.headers);
		} else {
			let params = new HttpParams({ encoder: new CustomEncoder() });
			params = this.parseParams(params, query, []);
			return this.client.post(url, params, this.headers);
		}
	}

	trackFileUploadProgress(url, query, file): Observable<any> {
		let formData = new FormData();
		formData = this.parseQuery(formData, query, []);
		formData.append('file', file);
		const req = new HttpRequest('POST', url, formData, {
			reportProgress: true
		});

		return this.client.request(req);
	}

	put(url, query, file?): Observable<any> {
		let params = new HttpParams({ encoder: new CustomEncoder() });

		params = this.parseParams(params, query, []);

		return this.client.put(url, params, this.headers);
	}

	delete(url, query?): Observable<any> {
		let params = new HttpParams({ encoder: new CustomEncoder() });
		params = this.parseParams(params, query, []);
		return this.client.delete(url, { params: params });
	}

	public serialize(query: any, prefix: any): any {
		let str = [];
		for (let p in query) {
			if (query.hasOwnProperty(p)) {
				var k = prefix ? prefix + "[" + p + "]" : p, v = query[p];
				str.push((v !== null && typeof v === "object") ?
					this.serialize(v, k) :
					k + "=" + encodeURIComponent(v));
			}
		}

		return str.join("&");
	}

	private parseParams(params, query, depth) {
		for (let q in query) {
			if (typeof query[q] === 'object') {
				let newDepth = [];
				for (let d = 0; d < depth.length; d++) {
					newDepth.push(depth[d]);
				}
				newDepth.push(q);
				params = this.parseParams(params, query[q], newDepth);
			} else {
				let s = q;
				for (let d = 0; d < depth.length; d++) {
					if (d > 0) {
						s += '[' + depth[d] + ']';
					} else {
						s = depth[d];
					}

					if (d === depth.length - 1) {
						s += '[' + q + ']';
					}
				}

				params = params.append(s, query[q]);
			}
		}

		return params;
	}

	private parseQuery(formData: any, query: any, depth: any) {
		for (let q in query) {
			if (typeof query[q] === 'object') {
				depth.push(q);
				formData = this.parseQuery(formData, query[q], depth);
			} else {
				let s = q;
				for (let d = 0; d < depth.length; d++) {
					if (d > 0) {
						s += '[' + depth[d] + ']';
					} else {
						s = depth[d];
					}

					if (d === depth.length - 1) {
						s += '[' + q + ']';
					}
				}

				formData.append(s, query[q]);
			}
		}

		return formData;
	}
}

/**
 * Need a custom encoder for plus signs
 */
class CustomEncoder implements HttpParameterCodec {
	encodeKey(key: string): string {
		return encodeURIComponent(key);
	}

	encodeValue(value: string): string {
		return encodeURIComponent(value);
	}

	decodeKey(key: string): string {
		return decodeURIComponent(key);
	}

	decodeValue(value: string): string {
		return decodeURIComponent(value);
	}
}