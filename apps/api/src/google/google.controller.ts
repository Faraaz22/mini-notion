import { Controller } from '@nestjs/common';
import { GoogleService } from './google.service';
import { disconnect } from 'process';

@Controller('google')
export class GoogleController {
  //   constructor(private googleService: GoogleService){}

  //   @Get('connect')
  //   connect(@Query('service') service: 'calendar' | 'gmail'){
  //       const url = this.googleService.getAuthurl(service);
  //       return {url};
  //   }

  //   @Get('callback')
  //   callback(){}

  //   @Post('disconnet')
  //    disconnect(@GetUser('sub') userId: number) {
  //   return this.googleAuthService.disconnect(userId);
  // }

}
