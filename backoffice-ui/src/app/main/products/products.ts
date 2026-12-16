import { Component, effect, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ProductStore } from '../../store/product/product.store';
import { ProductService } from '../../shared/services/product.service';
import { sanitizeProductTemplate } from '../../core/models/class/product-template.model';

@Component({
  selector: 'app-products',
  imports: [RouterOutlet],
  templateUrl: './products.html',
  styleUrl: './products.scss',
})
export class Products implements OnInit {
  private readonly productStore = inject(ProductStore);
  private readonly productService = inject(ProductService);

  constructor() {
    effect(() => {
      if (this.productStore.templateSuccess()) {
        this.productService.templates.set(sanitizeProductTemplate(this.productStore.template()));
        // Only clear the template flags - a full reset() here also wiped a
        // product detail fetch that was racing it on a hard refresh.
        this.productStore.resetTemplateState();
      }
    });
  }

  ngOnInit(): void {
    this.productStore.getTemplate();
  }
}
