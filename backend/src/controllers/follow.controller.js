
import {
  followUser,
  unfollowUser,
  getFollowers as getFollowersList,
  getFollowing as getFollowingList,
} from "../services/follow.service.js";

export const follow = async (req, res, next) => {
  try {
    const result = await followUser(
      req.user.userId,
      req.params.userId
    );

    res.status(200).json({
      success: true,
      message: "User followed successfully",
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const unfollow = async (req, res, next) => {
  try {
    const result = await unfollowUser(
      req.user.userId,
      req.params.userId
    );

    res.status(200).json({
      success: true,
      message: "User unfollowed successfully",
      ...result,
    });
  } catch (error) {
    next(error);
  }
};


export const getFollowers = async (req, res, next) => {
  try {
    const result = await getFollowersList(
      req.params.username,
      req.user.userId
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getFollowing = async (req, res, next) => {
  try {
    const result = await getFollowingList(
      req.params.username,
      req.user.userId
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};
