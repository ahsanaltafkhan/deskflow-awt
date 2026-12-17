export async function paginate(Model, filter, { page, limit }, populate) {
  const query = Model.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
  for (const path of [populate ?? []].flat()) query.populate(path, 'name email');
  const [data, total] = await Promise.all([query, Model.countDocuments(filter)]);
  return { data, page, limit, total };
}
