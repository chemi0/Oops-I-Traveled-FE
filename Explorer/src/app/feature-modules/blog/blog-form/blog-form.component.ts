import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, Params } from '@angular/router';
import { BlogService } from '../blog.service';
import { Blog, BlogStatus } from '../model/blog.model';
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

  blogStatus: BlogStatus = BlogStatus.Draft; // Initially always draft
  BlogStatus = BlogStatus; // Exposing the enum to the template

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

          //this.blogStatus = blog.status; // Saving the status

          this.blogStatus = this.resolveStatus(blog.status); // helper function to save the status of the blog

          this.blogForm.patchValue({
            title: blog.title,
            description: blog.description,
            images: blog.images
          });
          this.applyStatusConstraints(); // based on which status the blog is in, the constraints are applied
        }
      },
      error: (err) => {
        console.error('Error loading blog:', err);
      }
    });
  }

   private resolveStatus(status: any): BlogStatus {
    if (typeof status === 'number') {
      return status;
    }
    switch (status.toString()) {
      case 'Draft': return BlogStatus.Draft;
      case 'Published': return BlogStatus.Published;
      case 'Archived': return BlogStatus.Archived;
      case 'Closed': return BlogStatus.Closed;
      case 'Active': return BlogStatus.Active;
      case 'Famous': return BlogStatus.Famous;
      default: return BlogStatus.Draft;
    }
  }

  onFileSelected(event: any): void {
  const file: File = event.target.files[0];
  if (!file) return;

  this.blogService.uploadImage(file).subscribe({
    next: (url: string) => {
      const currentImages = this.blogForm.value.images || [];
      this.blogForm.patchValue({ images: [...currentImages, url] });
    },
    error: (err) => console.error('Image upload failed', err)
  });
}


  applyStatusConstraints(): void {
    if (this.blogStatus === BlogStatus.Published) {
      this.blogForm.get('title')?.disable(); // when the blog is published, you can only edit the description
    } else if (this.blogStatus === BlogStatus.Archived) {
      this.blogForm.disable(); // when the blog is archived, it's basically read-only, you can't edit anything about it
    }
  }

  addImage(): void {
    if (this.blogStatus !== BlogStatus.Draft) return; // if the blog is published or arhived, you can't add images
    if (this.imageUrl.trim()) {
      const currentImages = this.blogForm.value.images || [];
      this.blogForm.patchValue({
        images: [...currentImages, this.imageUrl.trim()]
      });
      this.imageUrl = '';
    }
  }

  removeImage(index: number): void {
    if (this.blogStatus !== BlogStatus.Draft) return; // same things as adding images when the blog isn't a draft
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
    // since particular fields are getting disabled, but we still might need their values, I think it's the best to just run getRawValue since it includes disabled fields
    const formValues = this.blogForm.getRawValue();

    const blogData: BlogUpdate = {
      title: formValues.title,
      description: formValues.description,
      images: formValues.images || []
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

  onPublish(): void {
    if (this.blogId) {
      this.blogService.publishBlog(this.blogId).subscribe({
        next: (blog) => {
          this.blogStatus = this.resolveStatus(blog.status);
          this.applyStatusConstraints();
        },
        error: (err) => console.error(err)
      });
    }
  }

  onArchive(): void {
    if (this.blogId) {
      this.blogService.archiveBlog(this.blogId).subscribe({
        next: (blog) => {
          this.blogStatus = this.resolveStatus(blog.status);
          this.applyStatusConstraints();
        },
        error: (err) => console.error(err)
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/my-blogs']);
  }

  public getStatusLabel(status: BlogStatus): string {
    switch (status) {
      case BlogStatus.Draft:   return 'DRAFT';
      case BlogStatus.Published: return 'PUBLISHED';
      case BlogStatus.Archived:  return 'ARCHIVED';
      case BlogStatus.Closed:    return 'CLOSED';
      case BlogStatus.Active:    return 'ACTIVE';
      case BlogStatus.Famous:    return 'FAMOUS';
      default: return '';
    }
  }
}