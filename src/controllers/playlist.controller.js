
import mongoose from "mongoose";
import { asyncHandler } from "../utiles/asyncHandler.js";
import { ApiError } from "../utiles/ApiError.js";
import { ApiResponse } from "../utiles/ApiResponse.js";
import { Playlist } from "../models/playlist.model.js";
import { Video } from "../models/video.model.js";

const validateId = (id, message) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, message);
  }
};

const populatePlaylist = (query) =>
  query
    .populate("owner", "username fullName avatar")
    .populate("videos", "title description thumbnail videoFile duration views");

// Create playlist
const createPlaylist = asyncHandler(async (req, res) => {
  const { name, description } = req.body || {};

  if (typeof name !== "string" || !name.trim()) {
    throw new ApiError(400, "Playlist name is required");
  }

  if (typeof description !== "string" || !description.trim()) {
    throw new ApiError(400, "Playlist description is required");
  }

  const playlist = await Playlist.create({
    name: name.trim(),
    description: description.trim(),
    owner: req.user._id,
    videos: [],
  });

  const createdPlaylist = await populatePlaylist(
    Playlist.findById(playlist._id)
  );

  return res.status(201).json(
    new ApiResponse(201, createdPlaylist, "Playlist created successfully")
  );
});

// Get user's playlists
const getUserPlaylists = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  validateId(userId, "Invalid user ID");

  const playlists = await populatePlaylist(
    Playlist.find({ owner: userId }).sort({ createdAt: -1 })
  );

  return res.status(200).json(
    new ApiResponse(200, playlists, "User playlists fetched successfully")
  );
});

// Get single playlist
const getPlaylistById = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;

  validateId(playlistId, "Invalid playlist ID");

  const playlist = await populatePlaylist(
    Playlist.findById(playlistId)
  );

  if (!playlist) {
    throw new ApiError(404, "Playlist not found");
  }

  return res.status(200).json(
    new ApiResponse(200, playlist, "Playlist fetched successfully")
  );
});

// Update playlist
const updatePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  const body = req.body || {};

  validateId(playlistId, "Invalid playlist ID");

  const allowedFields = ["name", "description"];
  const unsupportedFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field)
  );

  if (unsupportedFields.length) {
    throw new ApiError(
      400,
      `Unsupported fields: ${unsupportedFields.join(", ")}`
    );
  }

  const updateData = {};

  if (body.name !== undefined) {
    if (typeof body.name !== "string" || !body.name.trim()) {
      throw new ApiError(400, "Playlist name cannot be empty");
    }
    updateData.name = body.name.trim();
  }

  if (body.description !== undefined) {
    if (
      typeof body.description !== "string" ||
      !body.description.trim()
    ) {
      throw new ApiError(400, "Playlist description cannot be empty");
    }
    updateData.description = body.description.trim();
  }

  if (!Object.keys(updateData).length) {
    throw new ApiError(400, "Provide name or description to update");
  }

  const updatedPlaylist = await populatePlaylist(
    Playlist.findOneAndUpdate(
      { _id: playlistId, owner: req.user._id },
      { $set: updateData },
      { new: true, runValidators: true }
    )
  );

  if (!updatedPlaylist) {
    const exists = await Playlist.exists({ _id: playlistId });

    if (!exists) {
      throw new ApiError(404, "Playlist not found");
    }

    throw new ApiError(403, "You are not authorized to update this playlist");
  }

  return res.status(200).json(
    new ApiResponse(200, updatedPlaylist, "Playlist updated successfully")
  );
});

// Delete playlist
const deletePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;

  validateId(playlistId, "Invalid playlist ID");

  const deletedPlaylist = await Playlist.findOneAndDelete({
    _id: playlistId,
    owner: req.user._id,
  });

  if (!deletedPlaylist) {
    const exists = await Playlist.exists({ _id: playlistId });

    if (!exists) {
      throw new ApiError(404, "Playlist not found");
    }

    throw new ApiError(403, "You are not authorized to delete this playlist");
  }

  return res.status(200).json(
    new ApiResponse(200, {}, "Playlist deleted successfully")
  );
});

// Add video to playlist
const addVideoToPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  validateId(playlistId, "Invalid playlist ID");
  validateId(videoId, "Invalid video ID");

  const playlist = await Playlist.findOne({
    _id: playlistId,
    owner: req.user._id,
  });

  if (!playlist) {
    const exists = await Playlist.exists({ _id: playlistId });

    if (!exists) {
      throw new ApiError(404, "Playlist not found");
    }

    throw new ApiError(403, "You are not authorized to modify this playlist");
  }

  const video = await Video.exists({
    _id: videoId,
    isPublished: true,
  });

  if (!video) {
    throw new ApiError(404, "Published video not found");
  }

  await Playlist.updateOne(
    { _id: playlistId, owner: req.user._id },
    { $addToSet: { videos: videoId } }
  );

  const updatedPlaylist = await populatePlaylist(
    Playlist.findById(playlistId)
  );

  return res.status(200).json(
    new ApiResponse(200, updatedPlaylist, "Video added to playlist successfully")
  );
});

// Remove video from playlist
const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  validateId(playlistId, "Invalid playlist ID");
  validateId(videoId, "Invalid video ID");

  const result = await Playlist.updateOne(
    {
      _id: playlistId,
      owner: req.user._id,
      videos: videoId,
    },
    {
      $pull: { videos: videoId },
    }
  );

  if (result.matchedCount === 0) {
    const playlist = await Playlist.findById(playlistId);

    if (!playlist) {
      throw new ApiError(404, "Playlist not found");
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
      throw new ApiError(403, "You are not authorized to modify this playlist");
    }

    throw new ApiError(404, "Video is not present in this playlist");
  }

  const updatedPlaylist = await populatePlaylist(
    Playlist.findById(playlistId)
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      updatedPlaylist,
      "Video removed from playlist successfully"
    )
  );
});

export {
  createPlaylist,
  getUserPlaylists,
  getPlaylistById,
  updatePlaylist,
  deletePlaylist,
  addVideoToPlaylist,
  removeVideoFromPlaylist,
};
