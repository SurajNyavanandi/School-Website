import mongoose from 'mongoose';

const dashboardLayoutSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'default',
    },
    timelineYears: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    closingThoughts: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    extraImages: {
      type: mongoose.Schema.Types.Mixed,
      default: [],
    },
    updatedBy: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

export const DashboardLayout =
  mongoose.models.DashboardLayout ||
  mongoose.model('DashboardLayout', dashboardLayoutSchema);
