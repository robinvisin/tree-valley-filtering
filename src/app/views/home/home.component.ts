import { Component, OnInit } from '@angular/core';
import { ConnectionService } from '../../services/connection.service';
import { DynamicFormService } from '../../common/forms/dynamic-form.service';
import { Validators } from '@angular/forms';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
	form: any = false;
	inputs: any = [
		{ field: 'name', validator: Validators.compose([Validators.required, Validators.pattern('^[0-9]{4}-?[0-9]{4}-?[0-9]{4}-?[0-9]{3,4}_?$')])},
		{ field: 'url' },
		{ field: 'cannonical' }
	]
	constructor(
		private connection: ConnectionService,
		private df: DynamicFormService,
	) { }

	ngOnInit() {
		this.form = this.df.createForm(this.inputs, { name: "Robin", url: 'some url', cannonical: 'cannonical variable' });
	}

	async submitForm() {
		console.log('form', this.form);
	}
}
