import { Routes } from '@angular/router';
import { LayerCadastrosComponent } from './pages/layer-cadastros/layer-cadastros.component';
import { LayerConfigComponent } from './pages/layer-config/layer-config.component';
import { LayerParamListComponent } from './pages/layer-param-list/layer-param-list.component';
import { LayerParamComponent } from './pages/layer-param/layer-param.component';

export const routes: Routes = [
  { path: '', redirectTo: 'parametrizacoes', pathMatch: 'full' },
  { path: 'cadastros', component: LayerCadastrosComponent },
  { path: 'config', component: LayerConfigComponent },
  { path: 'parametrizacoes', component: LayerParamListComponent },
  { path: 'parametrizacao', component: LayerParamComponent },
];
