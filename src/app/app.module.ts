import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// material components
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatListModule } from '@angular/material/list';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { CdkTableModule } from '@angular/cdk/table';
import { MatTreeModule } from '@angular/material/tree';
import { MatChipsModule } from '@angular/material/chips';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { LayoutModule } from '@angular/cdk/layout';

//services
import { ConnectionService } from '@service/connection.service';
import { InterceptorService } from '@service/interceptor.service';
import { DialogService } from '@service/dialog.service';
import { FormService } from '@service/form.service';

import { FilterPipe } from './pipes/filter.pipe';
import { HomeComponent } from './views/home/home.component';
import { DialogComponent } from './views/dialog/dialog.component';

@NgModule({
    declarations: [],
    bootstrap: [AppComponent], 
    imports: [
        AppComponent,
        HomeComponent,
        DialogComponent,
        FilterPipe,
        BrowserModule,
        AppRoutingModule,
        FormsModule,
        BrowserAnimationsModule,
        MatToolbarModule,
        MatSidenavModule,
        MatIconModule,
        MatProgressBarModule,
        MatPaginatorModule,
        MatButtonModule,
        MatListModule,
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatProgressSpinnerModule,
        MatTableModule,
        CdkTableModule,
        ReactiveFormsModule,
        MatSlideToggleModule,
        MatSelectModule,
        MatCheckboxModule,
        MatRadioModule,
        MatTooltipModule,
        MatDialogModule,
        MatTreeModule,
        MatChipsModule,
        MatAutocompleteModule,
        MatSnackBarModule,
        DragDropModule,
        LayoutModule], providers: [ConnectionService, DialogService, FormService, FilterPipe, { provide: HTTP_INTERCEPTORS, useClass: InterceptorService, multi: true }, provideHttpClient(withInterceptorsFromDi())] })
export class AppModule { }
