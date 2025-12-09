import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BlogListComponent } from './blog-list/blog-list.component';
import { BlogFormComponent } from './blog-form/blog-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { RouterModule } from '@angular/router';
import { BlogFeedComponent } from './blog-feed/blog-feed.component';
import { BlogViewComponent } from './blog-view/blog-view.component';

@NgModule({
  declarations: [
    BlogListComponent,
    BlogFormComponent,
    BlogFeedComponent,
    BlogViewComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MaterialModule,
    FormsModule,
    RouterModule
  ],
  exports: [
    BlogListComponent,
    BlogFeedComponent,
    BlogViewComponent,
  ]
})
export class BlogModule { }
