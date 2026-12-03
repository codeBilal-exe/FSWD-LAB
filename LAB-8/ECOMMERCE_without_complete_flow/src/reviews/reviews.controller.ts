import { Body, Controller, Delete, Get, Param, Patch, Post, Put } from '@nestjs/common';
import { ReviewsService } from './reviews.service';

@Controller()
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}
  @Get('reviews') findAll() { return this.reviews.findAll(); }
  @Get('reviews/:id') findOne(@Param('id') id: string) { return this.reviews.findOne(id); }
  @Get('products/:id/reviews') findForProduct(@Param('id') id: string) { return this.reviews.findForProduct(id); }
  @Post('reviews') create(@Body() body: unknown) { return this.reviews.create(body); }
  @Put('reviews/:id') replace(@Param('id') id: string, @Body() body: unknown) { return this.reviews.update(id, body); }
  @Patch('reviews/:id') update(@Param('id') id: string, @Body() body: unknown) { return this.reviews.update(id, body); }
  @Delete('reviews/:id') remove(@Param('id') id: string) { return this.reviews.remove(id); }
}
