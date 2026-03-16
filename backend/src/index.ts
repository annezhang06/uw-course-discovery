import express, { Request, Response } from "express";

import { Pool } from "pg";

const pool = new Pool({
  database: "uw_courses",
  host: "localhost",
});

const app = express();

app.use(express.json());

app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.get("/api/courses", async (req: Request, res: Response) => {
  const result = await pool.query("SELECT * FROM course");
  res.json(result.rows);
});

app.get("/api/courses/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  const course = await pool.query("SELECT * FROM course WHERE id = $1", [id]);
  const tags = await pool.query(
    `SELECT tag.name FROM tag
     JOIN course_tag ON tag.id = course_tag.tag_id
     WHERE course_tag.course_id = $1`,
    [id]
  );
  res.json({ ...course.rows[0], tags: tags.rows.map(t => t.name) });
});

app.listen(3001, () => {
  console.log("Backend running on port 3001");
});
