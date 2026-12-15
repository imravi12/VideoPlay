
import mongoose from "mongoose";
import { asyncHandler } from "../utiles/asyncHandler.js";
import { ApiError } from "../utiles/ApiError.js";
import { ApiResponse } from "../utiles/ApiResponse.js";
import { Playlist } from "../models/playlist.model.js";
import { Video } from "../models/video.model.js";

// Create a playlist
const createPlaylist = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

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

  const createdPlaylist = await Playlist.findById(playlist._id)
    .populate("owner", "username fullName avatar");

  return res.status(201).json(
    new ApiResponse(201, createdPlaylist, "Playlist created successfully")
  );
});

// Get all playlists of a user
const getUserPlaylists = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  const playlists = await Playlist.find({ owner: userId })
    .populate("owner", "username fullName avatar")
    .populate("videos", "title thumbnail duration views")
    .sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(200, playlists, "User playlists fetched successfully")
  );
});

// Get a single playlist
const getPlaylistById = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;

  if (!mongoose.isValidObjectId(playlistId)) {
    throw new ApiError(400, "Invalid playlist ID");
  }

  const playlist = await Playlist.findById(playlistId)
    .populate("owner", "username fullName avatar")
    .populate("videos", "title description thumbnail videoFile duration views");

  if (!playlist) {
    throw new ApiError(404, "Playlist not found");
  }

  return res.status(200).json(
    new ApiResponse(200, playlist, "Playlist fetched successfully")
  );
});

// Update playlist details
const updatePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  const { name, description } = req.body;

  if (!mongoose.isValidObjectId(playlistId)) {
    throw new ApiError(400, "Invalid playlist ID");
  }

  if (
    (name !== undefined && (typeof name !== "string" || !name.trim())) ||
    (description !== undefined &&
      (typeof description !== "string" || !description.trim()))
  ) {
    throw new ApiError(400, "Name and description cannot be empty");
  }

  if (name === undefined && description === undefined) {
    throw new ApiError(400, "Provide name or description to update");
  }

  const playlist = await Playlist.findById(playlistId);

  if (!playlist) {
    throw new ApiError(404, "Playlist not found");
  }

  if (playlist.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to update this playlist");
  }

  if (name !== undefined) playlist.name = name.trim();
  if (description !== undefined) playlist.description = description.trim();

  await playlist.save();

  const updatedPlaylist = await Playlist.findById(playlistId)
    .populate("owner", "username fullName avatar")
    .populate("videos", "title thumbnail duration views");

  return res.status(200).json(
    new ApiResponse(200, updatedPlaylist, "Playlist updated successfully")
  );
});

// Delete playlist
const deletePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;

  if (!mongoose.isValidObjectId(playlistId)) {
    throw new ApiError(400, "Invalid playlist ID");
  }

  const playlist = await Playlist.findById(playlistId);

  if (!playlist) {
    throw new ApiError(404, "Playlist not found");
  }

  if (playlist.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to delete this playlist");
  }

  await playlist.deleteOne();

  return res.status(200).json(
    new ApiResponse(200, {}, "Playlist deleted successfully")
  );
});

// Add a video to playlist
const addVideoToPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  if (
    !mongoose.isValidObjectId(playlistId) ||
    !mongoose.isValidObjectId(videoId)
  ) {
    throw new ApiError(400, "Invalid playlist or video ID");
  }

  const playlist = await Playlist.findById(playlistId);

  if (!playlist) {
    throw new ApiError(404, "Playlist not found");
  }

  if (playlist.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to modify this playlist");
  }

  const video = await Video.findOne({
    _id: videoId,
    isPublished: true,
  });

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  await Playlist.updateOne(
    { _id: playlistId },
    { $addToSet: { videos: videoId } }
  );

  const updatedPlaylist = await Playlist.findById(playlistId)
    .populate("owner", "username fullName avatar")
    .populate("videos", "title thumbnail duration views");

  return res.status(200).json(
    new ApiResponse(200, updatedPlaylist, "Video added to playlist successfully")
  );
});

// Remove a video from playlist
const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  if (
    !mongoose.isValidObjectId(playlistId) ||
    !mongoose.isValidObjectId(videoId)
  ) {
    throw new ApiError(400, "Invalid playlist or video ID");
  }

  const playlist = await Playlist.findById(playlistId);

  if (!playlist) {
    throw new ApiError(404, "Playlist not found");
  }

  if (playlist.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to modify this playlist");
  }

  if (!playlist.videos.some((id) => id.toString() === videoId)) {
    throw new ApiError(404, "Video is not present in this playlist");
  }

  await Playlist.updateOne(
    { _id: playlistId },
    { $pull: { videos: videoId } }
  );

  const updatedPlaylist = await Playlist.findById(playlistId)
    .populate("owner", "username fullName avatar")
    .populate("videos", "title thumbnail duration views");

  return res.status(200).json(
    new ApiResponse(200, updatedPlaylist, "Video removed from playlist successfully")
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
