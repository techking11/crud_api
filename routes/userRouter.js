const express = require('express');
const users = require('../controllers/userController');

const userRouter = express.Router();

userRouter.route("/").post(users.validateUser, users.createUser).get(users.getAllUsers);
userRouter.route("/:id").get(users.getUser).patch(users.validateUser, users.updateUser).delete(users.deleteUser);

module.exports = userRouter;