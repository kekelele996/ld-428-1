import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PortfolioDocument = HydratedDocument<Portfolio>;

@Schema({ timestamps: true })
export class Portfolio {
  @Prop({ required: true })
  userId!: string;

  @Prop({ required: true })
  name!: string;

  @Prop()
  description?: string;

  @Prop()
  coverUrl?: string;

  @Prop({ type: [Types.ObjectId], default: [] })
  artworkIds!: Types.ObjectId[];
}

export const PortfolioSchema = SchemaFactory.createForClass(Portfolio);
