// my-bundles.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TourBundle } from '../feature-modules/tour-authoring/model/tour-bundle.model';
import { BundlesService } from '../feature-modules/tour-authoring/services/bundles.service';


@Component({
  selector: 'xp-my-bundles',
  templateUrl: './my-bundles.component.html',
  styleUrls: ['./my-bundles.component.css']
})
export class MyBundlesComponent implements OnInit {
  bundles: TourBundle[] = [];

  constructor(private router: Router, private bundlesService: BundlesService) {}

  ngOnInit(): void {
    this.loadBundles();
  }

  loadBundles() {
    this.bundlesService.getMyBundles().subscribe(b => this.bundles = b);
  }

  createBundle() {
    this.router.navigate(['/bundle-form']);
  }

  editBundle(id: number) {
    this.router.navigate([`/bundle-form/${id}`]);
  }

  deleteBundle(id: number) {
    if (!confirm('Are you sure?')) return;
    this.bundlesService.deleteBundle(id).subscribe(() => this.loadBundles());
  }

  publishBundle(id: number) {
    this.bundlesService.publishBundle(id).subscribe(() => this.loadBundles());
  }

  archiveBundle(id: number) {
    this.bundlesService.archiveBundle(id).subscribe(() => this.loadBundles());
  }
}
