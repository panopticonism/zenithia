import type { Request, Response } from "express";
import Project from "./models/Project";
import Task from "./models/Task";
import { canLinkTo, editableFields, isOwnedBy } from "./ownership";

export const getTasks = async (req: Request, res: Response): Promise<void> => {
  try {
    const tasks = await Task.findAll({
      where: { user_id: req.userId },
      include: [
        {
          model: Project,
          as: "project",
          attributes: ["id", "title"],
        },
      ],
    });
    res.status(200).json(tasks);
  } catch (error) {
    res
      .status(500)
      .json({ error: "An error occurred while retrieving your tasks." });
  }
};

export const postTask = async (req: Request, res: Response): Promise<void> => {
  const { body } = req;

  try {
    if (!(await canLinkTo(Project, body.project_id, req.userId))) {
      res.status(400).json({ message: "Project not found." });
      return;
    }
    await Task.create({ ...body, user_id: req.userId });
    res.status(200).send(`Task added successfully.`);
  } catch (error) {
    res
      .status(500)
      .json({ error: "An error occurred while adding your task." });
  }
};

export const updateTask = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { body, params } = req;

  try {
    if (!(await isOwnedBy(Task, params.id, req.userId))) {
      res.status(404).json({ message: "Task not found." });
      return;
    }
    if (!(await canLinkTo(Project, body.project_id, req.userId))) {
      res.status(400).json({ message: "Project not found." });
      return;
    }
    await Task.update(editableFields(body), {
      where: { id: params.id, user_id: req.userId },
    });
    res.status(200).send(`Task with id: ${params.id} has been updated.`);
  } catch (error) {
    res
      .status(500)
      .json({ error: "An error occurred while updating your task." });
  }
};

export const deleteTask = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { params } = req;

  try {
    const deleted = await Task.destroy({
      where: { id: params.id, user_id: req.userId },
    });
    if (!deleted) {
      res.status(404).json({ message: "Task not found." });
      return;
    }
    res.status(200).send(`Task with id: ${params.id} has been deleted.`);
  } catch (error) {
    res
      .status(500)
      .json({ error: "An error occurred while deleting your task." });
  }
};
