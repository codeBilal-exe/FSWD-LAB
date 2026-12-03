import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { CurrentUser, Public, Roles } from '../auth/auth.decorators';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewsService } from './reviews.service';

@Controller()
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}
  @Public()
  @Get('reviews')
  findAll() { return this.reviews.findAll(); }
  @Public()
  @Get('products/:id/reviews')
  findForProduct(@Param('id', ParseIntPipe) id: number) {
    return this.reviews.findForProduct(id);
  }
  @Roles('customer')
  @Post('reviews')
  create(@CurrentUser() user: AuthUser, @Body() body: CreateReviewDto) {
    return this.reviews.create(user, body);
  }
}
