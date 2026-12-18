import type { Model, ModelStatic } from "sequelize";

export const isOwnedBy = async (
  model: ModelStatic<Model>,
  id: unknown,
  userId: string
): Promise<boolean> => {
  if (typeof id !== "string") {
    return false;
  }
  return (await model.count({ where: { id, user_id: userId } })) > 0;
};

// Links to other records are optional, so an empty one is always fine.
export const canLinkTo = async (
  model: ModelStatic<Model>,
  id: unknown,
  userId: string
): Promise<boolean> => !id || isOwnedBy(model, id, userId);

// An update must not move a record to another user or change its id.
export const editableFields = (body: Record<string, unknown>) => {
  const { id, user_id, ...fields } = body;
  return fields;
};
