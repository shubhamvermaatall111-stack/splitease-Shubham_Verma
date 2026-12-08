import { Router } from 'express';
import { listPeople, createPerson, deletePerson } from '../controllers/people.controller.js';
import { validate } from '../middleware/validate.js';
import { createPersonSchema } from '../validators/person.validator.js';

const router = Router();

// Week 2 people API (no auth — testable directly in Postman).
router.route('/').get(listPeople).post(validate(createPersonSchema), createPerson);
router.route('/:id').delete(deletePerson);

export default router;
