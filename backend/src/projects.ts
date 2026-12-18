import type { Request, Response } from "express";
import Client from "./models/Client";
import Project from "./models/Project";
import TimeTracker from "./models/TimeTracker";
import { canLinkTo, editableFields, isOwnedBy } from "./ownership";

export const getProjects = async (
  req: Request,
  res: Response
): Promise<void> => {
  const attributes = req.query.attributes as string[];
  try {
    const projects = await Project.findAll({
      where: { user_id: req.userId },
      include: !attributes
        ? [
            {
              model: Client,
              as: "client",
              attributes: ["id", "name"],
            },
            {
              model: TimeTracker,
              as: "time_tracker",
              attributes: ["id", "date", "total", "start_time", "finish_time"],
            },
          ]
        : undefined,
      attributes: attributes || undefined,
    });

    res.status(200).json(projects);
  } catch (error) {
    res
      .status(500)
      .json({ error: "An error occurred while retrieving your projects." });
  }
};

export const postProject = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { body } = req;

  try {
    if (!(await canLinkTo(Client, body.client_id, req.userId))) {
      res.status(400).json({ message: "Client not found." });
      return;
    }
    const project = await Project.create({
      ...body,
      user_id: req.userId,
    });

    res.status(201).json({ project });
  } catch (error) {
    res
      .status(500)
      .json({ error: "An error occurred while adding your project." });
  }
};

export const updateProjects = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { body, params } = req;

  try {
    if (!(await isOwnedBy(Project, params.id, req.userId))) {
      res.status(404).json({ message: "Project not found." });
      return;
    }
    if (!(await canLinkTo(Client, body.client_id, req.userId))) {
      res.status(400).json({ message: "Client not found." });
      return;
    }
    await Project.update(editableFields(body), {
      where: { id: params.id, user_id: req.userId },
    });
    res.status(200).send(`Project with id: ${params.id} has been updated.`);
  } catch (error) {
    res
      .status(500)
      .json({ error: "An error occurred while updating your project." });
  }
};

export const deleteProject = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { params } = req;

  try {
    const deleted = await Project.destroy({
      where: { id: params.id, user_id: req.userId },
    });
    if (!deleted) {
      res.status(404).json({ message: "Project not found." });
      return;
    }
    res.status(200).send(`Project with id: ${params.id} has been deleted.`);
  } catch (error) {
    res
      .status(500)
      .json({ error: "An error occurred while deleting your project." });
  }
};
