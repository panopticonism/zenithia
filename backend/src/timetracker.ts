import type { Request, Response } from "express";
import Project from "./models/Project";
import TimeTracker from "./models/TimeTracker";
import { canLinkTo, editableFields, isOwnedBy } from "./ownership";

export const getTimeTracker = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const timetrackers = await TimeTracker.findAll({
      where: { user_id: req.userId },
      include: [
        {
          model: Project,
          attributes: ["id", "title"],
        },
      ],
    });
    res.status(200).json(timetrackers);
  } catch (error) {
    res.status(500).json({
      error: "An error occurred while retrieving your time tracker data.",
    });
  }
};

export const postTimeTracker = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { body } = req;
  try {
    if (!(await canLinkTo(Project, body.project_id, req.userId))) {
      res.status(400).json({ message: "Project not found." });
      return;
    }
    await TimeTracker.create({
      ...body,
      user_id: req.userId,
    });
    res.status(200).send(`Timestamp added successfully.`);
  } catch (error) {
    res
      .status(500)
      .json({ error: "An error occurred while adding your timestamp." });
  }
};

export const updateTimeTracker = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { body, params } = req;
  try {
    if (!(await isOwnedBy(TimeTracker, params.id, req.userId))) {
      res.status(404).json({ message: "Entry not found." });
      return;
    }
    if (!(await canLinkTo(Project, body.project_id, req.userId))) {
      res.status(400).json({ message: "Project not found." });
      return;
    }
    await TimeTracker.update(editableFields(body), {
      where: { id: params.id, user_id: req.userId },
    });
    res.status(200).send(`Entry with id: ${params.id} has been updated.`);
  } catch (error) {
    console.log(error);
    res
      .status(500)
      .json({ error: "An error occurred while updating your entry." });
  }
};

export const deleteTimeTracker = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { params } = req;
  try {
    const deleted = await TimeTracker.destroy({
      where: { id: params.id, user_id: req.userId },
    });
    if (!deleted) {
      res.status(404).json({ message: "Entry not found." });
      return;
    }
    res.status(200).send(`Entry with id: ${params.id} has been deleted.`);
  } catch (error) {
    res
      .status(500)
      .json({ error: "An error occurred while deleting your entry." });
  }
};
