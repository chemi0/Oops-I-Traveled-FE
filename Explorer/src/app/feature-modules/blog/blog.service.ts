import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { Blog } from './model/blog.model';
import { BlogCreate } from './model/blog-create.model';
import { BlogUpdate } from './model/blog-update.model';
import { Vote, VoteRequest } from './model/vote.model';
import { BlogCommentCreate } from './model/comment-create.model';
import { BlogCommentUpdate } from './model/comment-update.model';
import { marked } from 'marked';
import { createMarkedRenderer } from '../../shared/marked-renderer/marked-renderer';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Injectable({
  providedIn: 'root'
})
export class BlogService {

  constructor(
    private http: HttpClient,
    private sanitizer: DomSanitizer,
  ) {
    const renderer = createMarkedRenderer();
    marked.use({ renderer });
  }

  getMyBlogs(): Observable<Blog[]> {
    return this.http.get<Blog[]>(environment.apiHost + 'blog/my'); // getMyBlogs()
  }

  getBlog(id: number): Observable<Blog> {
    const url = environment.apiHost + 'blog/' + id;
    console.log('Calling API:', url);
    return this.http.get<Blog>(url);
  }

  getHtmlDescriptions(blogs: Blog[]): Blog[]{
    blogs.forEach(async (blog) => {
      blog.htmlDescription = await this.getMarkedHtml(blog.description);
    })
    return blogs;
  }

  async getMarkedHtml(desc: string): Promise<SafeHtml> {
    const html = await marked.parse(desc);
    const htmlDesc = this.sanitizer.bypassSecurityTrustHtml(html);
    return htmlDesc;
  }

  createBlog(blog: BlogCreate): Observable<Blog> {
    return this.http.post<Blog>(environment.apiHost + 'blog', blog); // createBlog()
  }

  updateBlog(id: number, blog: BlogUpdate): Observable<Blog> { // updateBLog()
    return this.http.put<Blog>(environment.apiHost + 'blog/' + id, blog);
  }

  publishBlog(id: number): Observable<Blog> {
    return this.http.put<Blog>(environment.apiHost + 'blog/' + id + '/publish', {});
  }

  archiveBlog(id: number): Observable<Blog> {
    return this.http.put<Blog>(environment.apiHost + 'blog/' + id + '/archive', {});
  }

  deleteBlog(id: number): Observable<void> {
    return this.http.delete<void>(environment.apiHost + 'blog/' + id);
  }

  getVisibleBlogs(): Observable<Blog[]> {
    return this.http.get<Blog[]>(environment.apiHost + 'blog');
  }

  addOrChangeVote(blogId: number, voteRequest: VoteRequest): Observable<Vote> {
    return this.http.post<Vote>(environment.apiHost + 'blog/' + blogId + '/votes', voteRequest)
  }

  removeVote(blogId: number): Observable<void> {
    return this.http.delete<void>(environment.apiHost + 'blog/' + blogId + '/votes');
  }

  addComment(newComment: BlogCommentCreate, blogId: number): Observable<void> {
    return this.http.put<void>(environment.apiHost + 'blog/comments/add/blogId=' + blogId, newComment);
  }

  updateComment(updatedComment: BlogCommentUpdate, blogId: number, commentId: number): Observable<void> {
    return this.http.put<void>(environment.apiHost + 'blog/comments/update/blogId=' + blogId + '/commentId=' + commentId, updatedComment);
  }

  deleteComment(blogId: number, commentId: number): Observable<void> {
    return this.http.delete<void>(environment.apiHost + 'blog/comments/delete/blogId=' + blogId + '/commentId=' + commentId);
  }

  addBlogCollaborator(blogId: number, collaboratorUsername: string) {
    return this.http.post<Blog>(
      environment.apiHost + 'blog/' + blogId + '/collaborators',
      { collaboratorUsername }
    );
  }

  removeBlogCollaborator(blogId: number, collaboratorUserId: number) {
    return this.http.delete<Blog>(
      environment.apiHost + 'blog/' + blogId + '/collaborators/' + collaboratorUserId
    );
  }

}

