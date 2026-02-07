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
  selectedFilter = 'All';

  constructor(
    private blogService: BlogService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadBlogs('All');
  }

  loadBlogs(filter: string): void {
    this.blogService.getVisibleBlogs().subscribe({
      next: (blogs) => { if (filter === 'All') {
        this.blogs = this.blogService.getHtmlDescriptions(blogs);
      } else if (filter === 'Active') {
        this.blogs = blogs.filter(blog => 
          blog.status === BlogStatus.Active || blog.status.toString() === 'Active'
        );
      } else if (filter === 'Famous') {
        this.blogs = blogs.filter(blog => 
          blog.status === BlogStatus.Famous || blog.status.toString() === 'Famous'
        );
      } },
      error: (err) => console.error('Error loading visible blogs:', err)
    });
  }

  openDetails(blog: Blog): void {
    this.router.navigate(['/blogs', blog.id]);
  }

  changeFilter(status: string): void {
    this.selectedFilter = status;
    this.loadBlogs(status);
  }

  getReadingTime(blog: Blog): number {
    const text = blog.description || '';
    const words = text.split(/\s+/).filter(w => w.length > 0).length;
    return Math.max(1, Math.ceil(words / 200));
  }
}
