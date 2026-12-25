import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { AuthenticatedRequest } from '../common/http-request';
import { PositiveIdPipe } from '../common/pipes/positive-id.pipe';
import { Public } from '../common/public.decorator';
import { Role } from '../common/roles';
import { Roles } from '../common/roles.decorator';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewsService } from './reviews.service';

@Controller()
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Public()
  @Get('reviews')
  findAll() {
    return this.reviews.findAll();
  }

  @Public()
  @Get('products/:id/reviews')
  findForProduct(@Param('id', PositiveIdPipe) id: number) {
    return this.reviews.findAll(id);
  }

  @Roles(Role.CUSTOMER)
  @Post('reviews')
  create(@Req() req: AuthenticatedRequest, @Body() body: CreateReviewDto) {
    return this.reviews.create(req.currentUser!, body);
  }
}
