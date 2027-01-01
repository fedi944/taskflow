import { Component } from '@angular/core';

@Component({
  selector: 'app-welcome',
  imports: [],
  templateUrl: './welcome.html'
})
export class Welcome {
  username = 'Itachi';
  appName = 'TaskFlow';
  isDisabled = true;
  count = 0;

increment() {
  this.count++;
}
}
