import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class AppService {
	loading: boolean = false;
	constructor(
		private snack: MatSnackBar,
	) { }

	handleError(e) {
		console.log('error', e);
		this.loading = false;
		this.snack.open(e.message ? e.message : 'Error!', "", { duration: 4000, panelClass: 'error' });
	}

	timeout(ms) {
		return new Promise((resolve, reject) => {
			setTimeout(() => {
				resolve(true);
			}, ms);
		});
	}
	indexArray(array, col) {
		let index = {};
		for(let i in array) {
			let row = array[i];
			if (col.constructor === Array) {
				let idx:any = [];
				for(let c in col) {
					idx.push(row[col[c]]);
				}
				idx = idx.join('-');
				index[idx] = row;
			} else {
				index[row[col]] = row;
			}
		}

		return index;
	}

	parseJWT(token) {
    	if (typeof token === 'string') {
	        var base64Url = token.split('.')[1];
	        var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
	        console.log('base64', window.atob(base64));
	        return JSON.parse(window.atob(base64));
	    } else {
	    	return false;
	    }
    }

    parseQuery(query) {
    	let query_string = "";
		for(let q in query) {
			if (query_string.length === 0) {
				query_string += `${q}=${query[q]}`;
			} else {
				query_string += `&${q}=${query[q]}`;
			}
		}

		return query_string;
    }

    async generateCode(existing?) {
    	if (!existing) existing = [];

    	let code = this.randomString(5);

    	if (existing.indexOf(code) > -1) {
    		return this.generateCode(existing);
    	}

    	return code;

    }

    randomString(length) {
	    if (!length)
	        length = 16;

	    let characters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
	    let charlength = characters.length - 1;
	    let randomString = '';

	    for(let i = 0; i < length; i++) {
	        randomString += characters[this.getRandomInt(0, charlength)];
	    }

	    return randomString;
	}

	getRandomArbitrary(min, max) {
	    return Math.random() * (max - min) + min;
	}

	getRandomInt(min, max) {
	    return Math.floor(Math.random() * (max - min + 1)) + min;
	}

	addZeros(num, len) {
		let s = "000000000" + num;
		if (!len) len = 4;
	    return s.substr(s.length - len);
	}

	updateCaseWords(string) {
		let words = string.split(" ");
		return words.map(word => {
			return word[0].toUpperCase() + word.substring(1);
		}).join(' ');
	}
}
