import { Component } from '@angular/core';
import { ConnectionService } from '@service/connection.service';
import { AppService } from '@service/app.service';
import { ActivatedRoute } from '@angular/router';

declare var window: any;

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
	valid: boolean = false;
	timer: number = 3600;
	constructor(
		private connection: ConnectionService,
		private ar: ActivatedRoute,
		public app: AppService
	) {
		this.checkPayload();
		// this.app.loading = true;

		// setTimeout(() => {
		// 	this.app.loading = false;
		// }, 2500);
	}

	checkPayload() {
		let signed_payload = new URLSearchParams(window.location.search).get('signed_payload');
		if (signed_payload) {
			try {
				let split = signed_payload.split('.');
				let data = JSON.parse(atob(split[0]));
				console.log('data', data);
				window.store = data.store_hash;
				this.valid = true;
			}

			catch(e) {
				console.log('e',e);
				this.valid = true;
			}
		} else {
			this.valid = true;
		}
	}
}
