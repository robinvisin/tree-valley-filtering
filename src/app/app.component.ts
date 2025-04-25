import { Component } from '@angular/core';
import { ConnectionService } from '@service/connection.service';
import { AppService } from '@service/app.service';
import { ActivatedRoute } from '@angular/router';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

declare var window: any;

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: true,
  imports: [CommonModule, RouterOutlet]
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
	}

	checkPayload() {
		let signed_payload = new URLSearchParams(window.location.search).get('signed_payload_jwt');
		if (signed_payload) {
			try {
				let split = signed_payload.split('.');
				let data = JSON.parse(atob(split[0]));
				console.log('data', data);
				window.store = data.store_hash;
				window.signed_payload = signed_payload;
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
