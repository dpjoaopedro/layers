import { Component } from '@angular/core';
import { LayerConfigComponent } from './pages/layer-config/layer-config.component';

@Component({
  selector: 'app-root',
  imports: [LayerConfigComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
}
