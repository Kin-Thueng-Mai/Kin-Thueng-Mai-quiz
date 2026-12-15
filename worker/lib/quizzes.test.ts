import { describe, expect, it } from 'vitest';

import { LIMITS } from '@shared/validation';

import { GENERAL_KNOWLEDGE_QUIZ, PREDEFINED_QUIZZES } from './quizzes';

describe('quizzes.ts', () => {
	describe('PREDEFINED_QUIZZES', () => {
		it('is a non-empty array', () => {
			expect(Array.isArray(PREDEFINED_QUIZZES)).toBe(true);
			expect(PREDEFINED_QUIZZES.length).toBeGreaterThan(0);
		});

		it('all quizzes have required properties', () => {
			for (const quiz of PREDEFINED_QUIZZES) {
				expect(quiz).toHaveProperty('id');
				expect(quiz).toHaveProperty('title');
				expect(quiz).toHaveProperty('questions');
				expect(typeof quiz.id).toBe('string');
				expect(typeof quiz.title).toBe('string');
				expect(Array.isArray(quiz.questions)).toBe(true);
			}
		});

		it('all quizzes have unique IDs', () => {
			const ids = PREDEFINED_QUIZZES.map((q) => q.id);
			const uniqueIds = [...new Set(ids)];
			expect(ids.length).toBe(uniqueIds.length);
		});

		it('all quizzes have at least one question', () => {
			for (const quiz of PREDEFINED_QUIZZES) {
				expect(quiz.questions.length).toBeGreaterThan(0);
			}
		});

		it('all quizzes have type "predefined"', () => {
			for (const quiz of PREDEFINED_QUIZZES) {
				expect(quiz.type).toBe('predefined');
			}
		});
	});

	describe('Question validation', () => {
		const allQuestions = PREDEFINED_QUIZZES.flatMap((q) => q.questions);

		it('all questions have required properties', () => {
			for (const question of allQuestions) {
				expect(question).toHaveProperty('text');
				expect(question).toHaveProperty('options');
				expect(question).toHaveProperty('correctAnswerIndex');
				expect(typeof question.text).toBe('string');
				expect(Array.isArray(question.options)).toBe(true);
				expect(typeof question.correctAnswerIndex).toBe('number');
			}
		});

		it('all questions have non-empty text', () => {
			for (const question of allQuestions) {
				expect(question.text.trim().length).toBeGreaterThan(0);
			}
		});

		it('all questions have at least 2 options', () => {
			for (const question of allQuestions) {
				expect(question.options.length).toBeGreaterThanOrEqual(2);
			}
		});

		it('all options are non-empty strings', () => {
			for (const question of allQuestions) {
				for (const option of question.options) {
					expect(typeof option).toBe('string');
					expect(option.trim().length).toBeGreaterThan(0);
				}
			}
		});

		it('all correctAnswerIndex values are within bounds', () => {
			for (const question of allQuestions) {
				expect(question.correctAnswerIndex).toBeGreaterThanOrEqual(0);
				expect(question.correctAnswerIndex).toBeLessThan(question.options.length);
			}
		});

		it('isDoublePoints is boolean or undefined', () => {
			for (const question of allQuestions) {
				if (question.isDoublePoints !== undefined) {
					expect(typeof question.isDoublePoints).toBe('boolean');
				}
			}
		});
	});

	describe('GENERAL_KNOWLEDGE_QUIZ', () => {
		it('is exported and non-empty', () => {
			expect(Array.isArray(GENERAL_KNOWLEDGE_QUIZ)).toBe(true);
			expect(GENERAL_KNOWLEDGE_QUIZ.length).toBeGreaterThan(0);
		});

		it('is used in predefined quizzes', () => {
			const generalQuiz = PREDEFINED_QUIZZES.find((q) => q.id === 'general');
			expect(generalQuiz).toBeDefined();
			expect(generalQuiz?.questions).toBe(GENERAL_KNOWLEDGE_QUIZ);
		});
	});

	describe('Specific quiz content', () => {
		it('contains the 20-question training quiz', () => {
			const general = PREDEFINED_QUIZZES.find((q) => q.id === 'general');
			expect(general).toBeDefined();
			expect(general?.questions.length).toBe(20);
		});

		it('contains the mixed set with 9 picture questions, 4 of them with 2 options', () => {
			const mix = PREDEFINED_QUIZZES.find((q) => q.id === 'ai-mix');
			expect(mix?.questions.length).toBe(20);
			const pictures = mix!.questions.filter((q) => q.backgroundImage);
			expect(pictures).toHaveLength(9);
			for (const q of pictures) expect(q.backgroundImage).toMatch(/^\/images\/ai\/[\w-]+\.webp$/);
			expect(mix!.questions.filter((q) => q.options.length === 2)).toHaveLength(4);
			for (const q of mix!.questions) expect(q.correctAnswerIndex).toBeLessThan(q.options.length);
		});

		it('contains the warm-up quiz', () => {
			const warmup = PREDEFINED_QUIZZES.find((q) => q.id === 'warmup');
			expect(warmup).toBeDefined();
		});

		it('every question explains its answer and fits the editor limits', () => {
			for (const question of PREDEFINED_QUIZZES.flatMap((q) => q.questions)) {
				expect(question.explanation?.trim().length).toBeGreaterThan(0);
				expect(question.explanation!.length).toBeLessThanOrEqual(LIMITS.EXPLANATION_MAX);
				expect(question.text.length).toBeLessThanOrEqual(LIMITS.QUESTION_TEXT_MAX);
				for (const option of question.options) expect(option.length).toBeLessThanOrEqual(LIMITS.OPTION_TEXT_MAX);
			}
		});
	});
});
