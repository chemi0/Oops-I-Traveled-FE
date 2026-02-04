import { Component, OnInit, Sanitizer } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Blog, BlogStatus, VoteType, CollaboratorDto } from '../model/blog.model';
import { BlogService } from '../blog.service';
import { VoteRequest } from '../model/vote.model';
import { BlogCommentCreate } from '../model/comment-create.model';
import { BlogCommentUpdate } from '../model/comment-update.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { SafeHtml } from '@angular/platform-browser';
import { FormControl, Validators } from '@angular/forms';

@Component({
  selector: 'xp-blog-view',
  templateUrl: './blog-view.component.html',
  styleUrls: ['./blog-view.component.css']
})
export class BlogViewComponent implements OnInit {
  blog?: Blog;
  BlogStatus = BlogStatus;
  VoteType = VoteType;

  newCommentText: string = '';
  editCommentText: string = '';
  editCommentId: number | null = null;

  user?: User;
    
  collaborators: CollaboratorDto[] = [];
  canManageCollabs = false;

  collabUsername = new FormControl('', [Validators.required, Validators.minLength(2)]);
  collabLoading = false;

  constructor(
    private route: ActivatedRoute,
    private blogService: BlogService,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
        this.authService.user$.subscribe(user => {
          this.user = user;
        });
        this.loadBlog(id);
    }
  }
  
  private loadBlog(id: number): void {
    this.blogService.getBlog(id).subscribe({
      next: async (blog) => {
        this.blog = blog;

        this.collaborators = blog.collaborators ?? [];
        this.canManageCollabs = !!blog.canManageCollaborators;

        this.blog.htmlDescription = await this.blogService.getMarkedHtml(this.blog.description);
        this.blog.status = this.resolveStatus(this.blog.status);
        // (BE često vrati 0/1/-1 ili enum broj; ovo mapira na VoteType)
        this.blog.currentUserVote = this.normalizeVote(this.blog.currentUserVote);
      },
      error: (err) => console.error('Error loading blog details: ', err)
    });
  }

  private normalizeVote(v: any): VoteType | null {
    if (v === null || v === undefined) return null;

    // Ako BE nekad vrati broj (stari slučaj)
    if (v === 1 || v === '1') return VoteType.Upvote;
    if (v === -1 || v === '-1') return VoteType.Downvote;

    // Ako BE vrati enum kao string
    if (typeof v === 'string') {
      const s = v.trim().toLowerCase();
      if (s === 'upvote') return VoteType.Upvote;
      if (s === 'downvote') return VoteType.Downvote;
    }

    // Ako BE vrati { voteType: "Upvote" } ili slično (dešava se nekad)
    if (typeof v === 'object' && v.voteType) {
      return this.normalizeVote(v.voteType);
    }

    return null;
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
      case 'Closed': return BlogStatus.Closed;
      case 'Active': return BlogStatus.Active;
      case 'Famous': return BlogStatus.Famous;
      default: return BlogStatus.Draft;
    }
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

  isInteractiveStatus(): boolean {
    if (!this.blog) return false;
    return (
      this.blog.status === BlogStatus.Published ||
      this.blog.status === BlogStatus.Active ||
      this.blog.status === BlogStatus.Famous
    );
  }

  isClosed(): boolean {
    return !!this.blog && this.blog.status === BlogStatus.Closed;
  }


  onUpvote(): void {
    if (!this.blog || !this.isInteractiveStatus()) return;
    
    const previous = this.blog.currentUserVote;

    // Ako je već upvote -> skini glas
    if (previous === VoteType.Upvote) {
      this.blogService.removeVote(this.blog.id).subscribe({
        next: () => {
          this.blog!.currentUserVote = null;
          this.blog!.voteScore = (this.blog!.voteScore || 0) - 1;

          this.loadBlog(this.blog!.id);
        },
        error: (err) => console.error('Error removing vote:', err)
      });
    } else {
      this.addOrChangeVote(VoteType.Upvote, previous);
    }
  }

  onDownvote(): void {
    if (!this.blog || !this.isInteractiveStatus()) return;
    
    const previous = this.blog.currentUserVote;

    if (previous === VoteType.Downvote) {
      this.blogService.removeVote(this.blog.id).subscribe({
        next: () => {
          this.blog!.currentUserVote = null;
          this.blog!.voteScore = (this.blog!.voteScore || 0) + 1;
          
          this.loadBlog(this.blog!.id);
        },
        error: (err) => console.error('Error removing vote:', err)
      });
    } else {
      this.addOrChangeVote(VoteType.Downvote, previous);
    }
  }

  private addOrChangeVote(voteType: VoteType, previous?: VoteType | null): void {
    if (!this.blog) return;

    const voteRequest: VoteRequest = { voteType };
    
    this.blogService.addOrChangeVote(this.blog.id, voteRequest).subscribe({
      next: () => {
        const score = this.blog!.voteScore || 0;

        if (!previous) {
          this.blog!.voteScore = score + (voteType === VoteType.Upvote ? 1 : -1);
        } else if (previous === VoteType.Upvote && voteType === VoteType.Downvote) {
          this.blog!.voteScore = score - 2;
        } else if (previous === VoteType.Downvote && voteType === VoteType.Upvote) {
          this.blog!.voteScore = score + 2;
        }

        this.blog!.currentUserVote = voteType;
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

  addComment(): void {
    if (!this.blog || !this.newCommentText.trim()) return;
    const newComment: BlogCommentCreate = {
      userId: 0,
      content: this.newCommentText.trim()
    };
    this.blogService.addComment(newComment, this.blog.id).subscribe({
      next: () => {
        this.newCommentText = '';
        this.loadBlog(this.blog!.id);
      },
      error: (err) => console.error('Error adding comment:', err)
    });
  }

  canManipulateComment(creationTime: Date): boolean {
    const fifteenMinutesInMs = 15 * 60 * 1000;
    const targetTime = new Date(creationTime).getTime() + fifteenMinutesInMs;
    const currentTime = new Date().getTime();
    return currentTime <= targetTime;
  }

  onEditComment(id: number, content: string): void {
    this.editCommentId = id;
    this.editCommentText = content;
  }

  saveEditedComment(id: number, userId: number): void {
    if (!this.blog || !this.editCommentText.trim()) return;
    const updatedComment: BlogCommentUpdate = {
      id: id,
      userId: userId,
      content: this.editCommentText.trim()
    };
    this.blogService.updateComment(updatedComment, this.blog.id, id).subscribe({
      next: () => {
        this.editCommentId = null;
        this.editCommentText = '';
        this.loadBlog(this.blog!.id);
      },
      error: (err) => console.error('Error updating comment:', err)
    });
  }

  deleteComment(id: number): void {
    if (!this.blog) return;
    this.blogService.deleteComment(this.blog.id, id).subscribe({
      next: () => {
        this.loadBlog(this.blog!.id);
      },
      error: (err) => console.error('Error deleting comment:', err)
    });
  }

  addCollaborator(): void {
  if (!this.blog) return;
  if (this.collabUsername.invalid) return;

  const username = String(this.collabUsername.value).trim();
  if (!username) return;

  this.collabLoading = true;

  this.blogService.addBlogCollaborator(this.blog.id, username).subscribe({
    next: (updated: any) => {
      // ako BE vrati ceo blog:
      if (updated?.collaborators) {
        this.collaborators = updated.collaborators ?? [];
        this.blog = { ...(this.blog as Blog), ...updated };
      } else {
        // fallback:
        this.loadBlog(this.blog!.id);
      }

      this.collabUsername.setValue('');
      this.collabLoading = false;
    },
    error: (err) => {
      console.error('Add collaborator failed', err);
      alert(err?.error?.message ?? 'Add collaborator failed.');
      this.collabLoading = false;
    }
  });
}

removeCollaborator(userId: number): void {
  if (!this.blog) return;

  const ok = confirm('Remove collaborator?');
  if (!ok) return;

  this.collabLoading = true;

  this.blogService.removeBlogCollaborator(this.blog.id, userId).subscribe({
    next: (updated: any) => {
      if (updated?.collaborators) {
        this.collaborators = updated.collaborators ?? [];
        this.blog = { ...(this.blog as Blog), ...updated };
      } else {
        this.loadBlog(this.blog!.id);
      }
      this.collabLoading = false;
    },
    error: (err) => {
      console.error('Remove collaborator failed', err);
      alert(err?.error?.message ?? 'Remove collaborator failed.');
      this.collabLoading = false;
    }
  });
}

}