import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { Blog } from './model/blog.model';
import { BlogCreate } from './model/blog-create.model';
import { BlogUpdate } from './model/blog-update.model';

@Injectable({
  providedIn: 'root'
})
export class BlogService {

  constructor(private http: HttpClient) { } // injects HttpClient to make requests

  getMyBlogs(): Observable<Blog[]> {
    return this.http.get<Blog[]>(environment.apiHost + 'blog/my'); // getMyBlogs()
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

  getVisibleBlogs(): Observable<Blog[]> {
    return this.http.get<Blog[]>(environment.apiHost + 'blog');
  }

}