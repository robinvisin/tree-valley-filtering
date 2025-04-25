import { NgModule } from '@angular/core';
import { HTTP_INTERCEPTORS } from '@angular/common/http';

// Services
import { ConnectionService } from '@service/connection.service';
import { InterceptorService } from '@service/interceptor.service';
import { DialogService } from '@service/dialog.service';
import { FormService } from '@service/form.service';
import { FilterPipe } from './pipes/filter.pipe';

/**
 * This module only exists to provide services that need to be available
 * to the standalone components. The app is bootstrapped using the 
 * bootstrapApplication function in main.ts
 */
@NgModule({
  providers: [
    ConnectionService, 
    DialogService, 
    FormService, 
    FilterPipe, 
    { 
      provide: HTTP_INTERCEPTORS, 
      useClass: InterceptorService, 
      multi: true 
    }
  ]
})
export class AppModule { }
