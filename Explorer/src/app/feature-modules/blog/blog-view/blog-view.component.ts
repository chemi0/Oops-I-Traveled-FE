import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Blog } from '../model/blog.model';
import { BlogService } from '../blog.service';

@Component({
  selector: 'xp-blog-view',
  templateUrl: './blog-view.component.html',
  styleUrls: ['./blog-view.component.css']
})
export class BlogViewComponent implements OnInit {
  blog?: Blog;

  constructor(
    private route: ActivatedRoute,
    private blogService: BlogService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
        this.loadBlog(id);
    }
  }

  
  private loadBlog(id: number): void {          //koristimo getVisibleBlogs jer nemamo poseban endpoint za dobijanje bloga po id-ju
    this.blogService.getVisibleBlogs().subscribe({
    next: (blogs) => {
      this.blog = blogs.find(b => b.id === id);
      if (!this.blog) {
        console.error('Blog not found for id', id);
      }
    },
    error: (err) => console.error('Error loading blog details: ', err)
  });
  }
}
