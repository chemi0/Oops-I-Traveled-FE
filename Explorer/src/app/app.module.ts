import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { ShoppingCartModule } from './feature-modules/shopping-cart/shopping-cart.module';

import { BrowserModule } from '@angular/platform-browser';
import { StakeholdersModule } from './feature-modules/stakeholders/stakeholders-module';
import { AppRoutingModule } from './infrastructure/routing/app-routing.module';
import { AppComponent } from './app.component';
import { LayoutModule } from './feature-modules/layout/layout.module';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MaterialModule } from './infrastructure/material/material.module';
import { AdministrationModule } from './feature-modules/administration/administration.module';
import { BlogModule } from './feature-modules/blog/blog.module';
import { MarketplaceModule } from './feature-modules/marketplace/marketplace.module';
import { TourAuthoringModule } from './feature-modules/tour-authoring/tour-authoring.module';
import { TourExecutionModule } from './feature-modules/tour-execution/tour-execution.module';
import { LocalFoodsModule } from './feature-modules/local-foods/local-foods.module';

import { AuthModule } from './infrastructure/auth/auth.module';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { JwtInterceptor } from './infrastructure/auth/jwt/jwt.interceptor';
import { ConversationsComponent } from './feature-modules/feature-modules/stakeholders/messaging/conversations/conversations.component';
import { Token } from '@angular/compiler';
import { TokensModule } from './feature-modules/shopping-cart/tokens.module';
import { MyBundlesComponent } from './my-bundles/my-bundles.component';
import { BundleFormComponent } from './bundle-form/bundle-form.component';

@NgModule({
  declarations: [AppComponent, MyBundlesComponent, BundleFormComponent],
  imports: [
    BrowserModule,
    AppRoutingModule,
    LayoutModule,
    BrowserAnimationsModule,
    MaterialModule,
    AdministrationModule,
    BlogModule,
    MarketplaceModule,
    TourAuthoringModule,
    TourExecutionModule,
    AuthModule,
    StakeholdersModule,
    HttpClientModule,
    ShoppingCartModule,
    TokensModule,
    MaterialModule, 
    RouterModule,
    LocalFoodsModule,
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
