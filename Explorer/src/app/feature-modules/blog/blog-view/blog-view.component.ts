import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Blog, BlogStatus, VoteType } from '../model/blog.model';
import { BlogService } from '../blog.service';
import { VoteRequest } from '../model/vote.model';

@Component({
  selector: 'xp-blog-view',
  templateUrl: './blog-view.component.html',
  styleUrls: ['./blog-view.component.css']
})
export class BlogViewComponent implements OnInit {
  blog?: Blog;
  BlogStatus = BlogStatus;
  VoteType = VoteType;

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
      } else {
        this.blog.status = this.resolveStatus(this.blog.status);
      }
    },
    error: (err) => console.error('Error loading blog details: ', err)
  });
  }

  // Helper function to convert status into string
  private resolveStatus(status: any): BlogStatus {
    if (typeof status === 'number') {
      return status;
    }
    switch (status.toString()) {
      case 'Draft': return BlogStatus.Draft;
      case 'Published': return BlogStatus.Published;
      case 'Archived': return BlogStatus.Archived;
      default: return BlogStatus.Draft;
    }
  }

  onUpvote(): void {
    if (!this.blog || this.blog.status !== BlogStatus.Published) return;

    if (this.blog.currentUserVote === VoteType.Upvote) {
      this.removeVote();
    } else {
      this.addOrChangeVote(VoteType.Upvote);
    }
  }

  onDownvote(): void {
    if (!this.blog || this.blog.status !== BlogStatus.Published) return;

    if (this.blog.currentUserVote === VoteType.Downvote) {
      this.removeVote();
    } else {
      this.addOrChangeVote(VoteType.Downvote);
    }
  }

  private addOrChangeVote(voteType: VoteType): void {
    if (!this.blog) return;

    const voteRequest: VoteRequest = { voteType };
    
    this.blogService.addOrChangeVote(this.blog.id, voteRequest).subscribe({
      next: () => {
        this.loadBlog(this.blog!.id);
      },
      error: (err) => console.error('Error voting:', err)
    });
  }

  private removeVote(): void {
    if (!this.blog) return;

    this.blogService.removeVote(this.blog.id).subscribe({
      next: () => {
        this.loadBlog(this.blog!.id);
      },
      error: (err) => console.error('Error removing vote:', err)
    });
  }
}
