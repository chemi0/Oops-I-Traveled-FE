import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Blog, BlogStatus } from '../model/blog.model';
import { BlogService } from '../blog.service';

@Component({
  selector: 'xp-blog-feed',
  templateUrl: './blog-feed.component.html',
  styleUrls: ['./blog-feed.component.css']
})
export class BlogFeedComponent implements OnInit {
  blogs: Blog[] = [];
  BlogStatus = BlogStatus;

  constructor(
    private blogService: BlogService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadBlogs();
  }

  loadBlogs(): void {
    this.blogService.getVisibleBlogs().subscribe({
      next: (blogs) => this.blogs = blogs,
      error: (err) => console.error('Error loading visible blogs:', err)
    });
  }

  openDetails(blog: Blog): void {
    this.router.navigate(['/blogs', blog.id]);
  }
}
