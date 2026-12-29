import { describe, expect, it } from 'vitest';
import { jobApplicationPayload, partnerApplicationPayload } from './applicationPayloads';
const job = { role: 'software_engineer', full_name: ' Ada ', email: 'ada@example.com', q1: 'Built a scheduler', q2: 'Coordination', location: 'Tokyo, Japan' };
describe('application schema mapping', () => {
  it('sends answers without legacy eligibility fields or review status', () => {
    const result = jobApplicationPayload({ ...job, status: 'accepted', user_id: 'another-user' });
    expect(result).toMatchObject({ full_name: 'Ada', answers: { q1: job.q1, q2: job.q2, location: job.location } });
    for (const key of ['q1', 'q2', 'is_berkeley_student', 'is_sf_based', 'status', 'user_id']) expect(result).not.toHaveProperty(key);
  });
  it('rejects empty answers, invalid email, and missing consent', () => {
    expect(() => jobApplicationPayload({ ...job, q1: '  ' })).toThrow();
    expect(() => jobApplicationPayload({ ...job, email: 'invalid' })).toThrow();
    expect(jobApplicationPayload({ ...job, location: '' }).answers.location).toBe('');
    expect(() => partnerApplicationPayload({ company_name: '  ', name: 'Ada', email: job.email, consent_precommercial: true })).toThrow();
  });
});
