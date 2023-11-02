import { Injectable } from '@angular/core';
import { ConnectionService } from '@service/connection.service';
import * as moment from 'moment';
declare var window: any;

@Injectable({
	providedIn: 'root'
})
export class RibonService {
	version: string = 'v1';
	constructor(
		private connection: ConnectionService,
	) {
		window.lambda ? '' : window.lambda = 'https://lambda.ribon.ca';
	}

	/**
	 * BigCommerce Requests
	 */
	async bcGet(uri, query, store?) {
		let query_string = this.parseQuery(query);

		return await this.connection.get(`${window.lambda}/api/${this.version}/${store ? store : window.store}${uri}?${query_string}`).toPromise();
	}

	async bcPost(uri, body, store?) {
		return await this.connection.post(`${window.lambda}/api/${this.version}/${store ? store : window.store}${uri}`, body).toPromise();
	}

	async bcPostForm(uri, body, file, store?) {
		return await this.connection.post(`${window.lambda}/api/${this.version}/${store ? store : window.store}${uri}`, body, file).toPromise();
	}

	async bcPut(uri, body, store?) {
		body.postType = 'put';
		return await this.connection.post(`${window.lambda}/api/${this.version}/${store ? store : window.store}${uri}`, body).toPromise();
	}

	async bcDelete(uri, body, store?) {
		body.postType = 'delete';
		return await this.connection.post(`${window.lambda}/api/${this.version}/${store ? store : window.store}${uri}`, body).toPromise();
	}

	/**
	 * Ribon Data Requests
	 */
	async getTokens() {
		let tokens = await this.connection.get(`${window.lambda}/api/v1/${window.store}/services/tokens`).toPromise();
		for (let token of tokens) {
			window[`ribon_${token.name}`] = token.url;
			window[`${token.name}_token`] = token.token;
			window[`${token.name}_expiry`] = token.expires;
		}

		return true;
	}
	async dataGet(uri, query) {
		let query_string = this.parseQuery(query);

		let expired = moment().toDate() >= moment(window.data_expiry).toDate();

		if (!window.data_token || expired) await this.getTokens();

		return await this.connection.get(`${window.ribon_data}/api/v1/data${uri}?${query_string}`).toPromise();
	}

	async dataPost(uri, body) {
		let expired = moment().toDate() >= moment(window.data_expiry).toDate();

		if (!window.data_token || expired) await this.getTokens();

		return await this.connection.post(`${window.ribon_data}/api/v1/data${uri}`, body).toPromise();
	}

	/*async dataDelete(uri, body) {
		return await this.connection.post(`${window.ribon_data}/api/v1/${uri}`, body).toPromise();	
	}*/

	/**
	 * Ribon mailer Requests
	 */

	async sendMail(mail_object) {
		let expired = moment().toDate() >= moment(window.mailer_expiry).toDate();

		if (!window.mailer_token || expired) await this.getTokens();

		return await this.connection.post(`https://mailer.ribon.ca/api/v1/mailer`, mail_object).toPromise();
	}

	parseQuery(query) {
		let query_string = "";
		for (let q in query) {
			if (typeof query[q] === 'object') {
				for (let n in query[q]) {
					query_string += `${q}[${n}]=${query[q][n]}`;
				}
			} else {
				if (query_string.length === 0) {
					query_string += `${q}=${query[q]}`;
				} else {
					query_string += `&${q}=${query[q]}`;
				}
			}
		}

		return query_string;
	}
}
