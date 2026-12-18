import type { Request, Response } from "express";
import Calendar from "./models/Calendar";
import { editableFields, isOwnedBy } from "./ownership";

export const getCalendar = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const calendars = await Calendar.findAll({
      where: { user_id: req.userId },
      attributes: ["id", "title", "start", "end", "created_at"],
    });
    res.status(200).json(calendars);
  } catch (error) {
    res
      .status(500)
      .json({ error: "An error occurred while retrieving your data." });
  }
};

export const updateCalendar = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { body, params } = req;
  try {
    if (!(await isOwnedBy(Calendar, params.id, req.userId))) {
      res.status(404).json({ message: "Calendar entry not found." });
      return;
    }
    await Calendar.update(editableFields(body), {
      where: { id: params.id, user_id: req.userId },
    });
    res.status(200).send(`Calendar with id: ${params.id} has been modified`);
  } catch (error) {
    res
      .status(500)
      .json({ error: "An error occurred while updating your entry." });
  }
};

export const deleteCalendar = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { params } = req;
  try {
    const deleted = await Calendar.destroy({
      where: { id: params.id, user_id: req.userId },
    });
    if (!deleted) {
      res.status(404).json({ message: "Calendar entry not found." });
      return;
    }
    res
      .status(200)
      .send(`Calendar entry with id: ${params.id} has been deleted.`);
  } catch (error) {
    res
      .status(500)
      .json({ error: "An error occurred while deleting your event." });
  }
};

export const postCalendar = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { body } = req;
  try {
    await Calendar.create({
      ...body,
      user_id: req.userId,
    });
    res.status(200).send(`Calendar event added successfully.`);
  } catch (error) {
    res
      .status(500)
      .json({ error: "An error occurred while adding your event." });
  }
};
