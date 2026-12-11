import { Schema, model, type InferSchemaType, Types } from 'mongoose';

const assessmentSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: 'User', required: true },
    projectName: { type: String, required: true, trim: true, maxlength: 120 },
    values: { type: Map, of: Number, required: true },
    groupWeights: { type: Map, of: Number },
    kpiWeights: { type: Map, of: Number },
    q: { type: Number, required: true, min: 0, max: 1 },
    level: { type: String, required: true, enum: ['high', 'acceptable', 'low'] },
    weakZones: { type: [String], default: [] },
  },
  { timestamps: true },
);

assessmentSchema.index({ userId: 1, createdAt: -1 });
assessmentSchema.index({ userId: 1, projectName: 1, createdAt: 1 });

export type AssessmentDoc = InferSchemaType<typeof assessmentSchema>;
export const AssessmentModel = model('Assessment', assessmentSchema);
