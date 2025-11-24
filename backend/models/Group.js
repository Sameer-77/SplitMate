import mongoose from 'mongoose';

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    groupCode: {
      type: String,
      required: true,
      unique: true,
      length: 6,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    currency: {
      type: String,
      required: true,
      default: 'INR',
      uppercase: true,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure owner is in members array
groupSchema.pre('save', function (next) {
  if (!this.members.includes(this.ownerId)) {
    this.members.push(this.ownerId);
  }
  next();
});

const Group = mongoose.model('Group', groupSchema);

export default Group;

