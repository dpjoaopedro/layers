import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LayerConfigComponent } from './pages/layer-config/layer-config.component';
import { LayerParamComponent } from './pages/layer-param/layer-param.component';

@Component({
  selector: 'app-root',
  imports: [CommonModule, LayerConfigComponent, LayerParamComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  activeTab: 'config' | 'param' = 'param';
}
