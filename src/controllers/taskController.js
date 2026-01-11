const TaskModel = require("../models/task");
const CustomError = require("../classes/CustomErrorClass");
const asyncErrorHandler =
  require("../controllers/errorController").asyncErrorHandler;

// https://dev.to/michaelikoko/server-side-pagination-with-expressjs-and-mongodb-3g5i
exports.getAllTasks = asyncErrorHandler(async (req, res) => {
  const sortBy = req.query.sortBy;
  const order = req.query.sortOrder || "asc";

  const statusFilter = req.query.status;

  const search = req.query.search;

  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const offset = (page - 1) * limit;

  let filter = statusFilter
    ? {
        status: statusFilter,
      }
    : undefined;

  if (search) {
    filter = filter ? filter : {};
    const regex = { $regex: search, $options: "i" };
    const $or = [{ title: regex }, { description: regex }];
    filter.$or = $or;
  }

  const tasks = await TaskModel.find(filter)
    .sort({ [sortBy]: order })
    .skip(offset)
    .limit(limit)
    .exec();

  const totalDocuments = await TaskModel.countDocuments({});
  const totalPages = Math.ceil(totalDocuments / limit);

  res.status(200).json({
    totalDocuments,
    totalPages,
    page,
    tasks,
  });
});

exports.getTask = asyncErrorHandler(async (req, res) => {
  const task = await TaskModel.findById(req.params.id).exec();

  if (task === null) {
    throw new CustomError("No task found", 404);
  }

  res.status(200).json(task);
});

exports.createTask = asyncErrorHandler(async (req, res) => {
  const newTask = await TaskModel.create(req.body);

  res.status(200).json(newTask);
});

exports.updateTask = asyncErrorHandler(async (req, res) => {
  const updTask = Object.assign(req.body);
  updTask.updatedAt = Date.now();
  await TaskModel.findByIdAndUpdate(req.params.id, updTask).exec();
  const updatedTask = await TaskModel.findById(req.params.id).exec();
  res.status(200).json(updatedTask);
});

exports.deleteTask = asyncErrorHandler(async (req, res) => {
  const oldTask = await TaskModel.findByIdAndDelete(req.params.id, req.body);
  res.status(200).json(oldTask);
});

exports.upload = asyncErrorHandler(async (req, res) => {
  const file = req.file;

  if (!file) {
    throw new CustomError("Please upload a file", 404);
  }

  // We need to update the task at _id to be updated
  await TaskModel.findByIdAndUpdate(req.params.id, { image: file.path });

  res.status(200).json({
    status: "success",
    message: "File has been uploaded successfully",
    path: file.path,
  });
});

exports.uploads = asyncErrorHandler(async (req, res, next) => {
  const task = await TaskModel.findById(req.params.id);

  res.sendFile(task.image, { root: __dirname + "../../../" });
});
