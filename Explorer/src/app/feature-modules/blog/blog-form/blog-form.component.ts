import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, Params } from '@angular/router';
import { BlogService } from '../blog.service';
import { Blog } from '../model/blog.model';
import { BlogCreate } from '../model/blog-create.model';
import { BlogUpdate } from '../model/blog-update.model';

@Component({
  selector: 'xp-blog-form',
  templateUrl: './blog-form.component.html',
  styleUrls: ['./blog-form.component.css']
})
export class BlogFormComponent implements OnInit {
  blogForm: FormGroup;
  isEditMode: boolean = false;
  blogId: number | null = null;
  imageUrl: string = '';

  constructor(
    private blogService: BlogService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.blogForm = new FormGroup({
      title: new FormControl('', [Validators.required, Validators.minLength(3)]),
      description: new FormControl('', [Validators.required, Validators.minLength(10)]),
      images: new FormControl([])
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe((params: Params) => {
      if (params['id']) {
        this.isEditMode = true;
        this.blogId = +params['id'];
        this.loadBlog(this.blogId);
      }
    });
  }

  loadBlog(id: number): void {
    this.blogService.getMyBlogs().subscribe({
      next: (blogs: Blog[]) => {
        const blog = blogs.find(b => b.id === id);
        if (blog) {
          this.blogForm.patchValue({
            title: blog.title,
            description: blog.description,
            images: blog.images
          });
        }
      },
      error: (err) => {
        console.error('Error loading blog:', err);
      }
    });
  }

  addImage(): void {
    if (this.imageUrl.trim()) {
      const currentImages = this.blogForm.value.images || [];
      this.blogForm.patchValue({
        images: [...currentImages, this.imageUrl.trim()]
      });
      this.imageUrl = '';
    }
  }

  removeImage(index: number): void {
    const currentImages = this.blogForm.value.images || [];
    currentImages.splice(index, 1);
    this.blogForm.patchValue({
      images: currentImages
    });
  }

  onSubmit(): void {
    if (this.blogForm.valid) {
      if (this.isEditMode && this.blogId) {
        this.updateBlog();
      } else {
        this.createBlog();
      }
    }
  }

  createBlog(): void {
    const blogData: BlogCreate = {
      title: this.blogForm.value.title,
      description: this.blogForm.value.description,
      images: this.blogForm.value.images || []
    };

    this.blogService.createBlog(blogData).subscribe({
      next: (result) => {
        console.log('Blog created successfully:', result);
        this.router.navigate(['/my-blogs']);
      },
      error: (err) => {
        console.error('Error creating blog:', err);
      }
    });
  }

  updateBlog(): void {
    if (!this.blogId) return;

    const blogData: BlogUpdate = {
      title: this.blogForm.value.title,
      description: this.blogForm.value.description,
      images: this.blogForm.value.images || []
    };

    this.blogService.updateBlog(this.blogId, blogData).subscribe({
      next: (result) => {
        console.log('Blog updated successfully:', result);
        this.router.navigate(['/my-blogs']);
      },
      error: (err) => {
        console.error('Error updating blog:', err);
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/my-blogs']);
  }
}