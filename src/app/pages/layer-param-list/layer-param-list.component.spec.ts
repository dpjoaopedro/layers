import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LayerParamListComponent } from './layer-param-list.component';

describe('LayerParamListComponent', () => {
  let component: LayerParamListComponent;
  let fixture: ComponentFixture<LayerParamListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LayerParamListComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(LayerParamListComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
