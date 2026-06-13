import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PortfolioDocument = HydratedDocument<Portfolio>;

@Schema({ timestamps: true, toJSON: { virtuals: true, getters: true } })
export class Portfolio {
  @Prop({ required: true })
  userId!: string;

  @Prop({ required: true })
  name!: string;

  @Prop()
  description?: string;

  @Prop()
  coverUrl?: string;

  @Prop({ type: [String], default: [] })
  artworkIds!: string[];
}

export const PortfolioSchema = SchemaFactory.createForClass(Portfolio);

PortfolioSchema.virtual('id').get(function (this: PortfolioDocument) {
  return this._id.toHexString();
});
