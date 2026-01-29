import { Component, OnInit } from '@angular/core';
import { Blog, BlogStatus } from '../model/blog.model';
import { BlogService } from '../blog.service';

@Component({
  selector: 'xp-blog-list',
  templateUrl: './blog-list.component.html',
  styleUrls: ['./blog-list.component.css']
})
export class BlogListComponent implements OnInit {
  blogs: Blog[] = [];

  BlogStatus = BlogStatus; // exposing the enum again, to make it available to HTML to show the Blog status on the actual card (no need to press edit to check what status it's in)

  constructor(private blogService: BlogService) { }

  ngOnInit(): void {
    this.loadBlogs();
  }

  loadBlogs(): void {
    this.blogService.getMyBlogs().subscribe({
      next: (result: Blog[]) => {
        this.blogs = this.blogService.getHtmlDescriptions(result);
      },
      error: (err) => {
        console.error('Error loading blogs:', err);
      }
    });
  }

  onDelete(blogId: number): void {
    const ok = confirm('Are you sure you want to delete this blog? This cannot be undone.');
    if (!ok) return;

    this.blogService.deleteBlog(blogId).subscribe({
      next: () => this.loadBlogs(),
      error: (err) => console.error('Error deleting blog:', err)
    });
  }

}

