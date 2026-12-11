import { Schema, model, type InferSchemaType } from 'mongoose';

const assessmentSchema = new Schema(
  {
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

assessmentSchema.index({ createdAt: -1 });

export type AssessmentDoc = InferSchemaType<typeof assessmentSchema>;
export const AssessmentModel = model('Assessment', assessmentSchema);
