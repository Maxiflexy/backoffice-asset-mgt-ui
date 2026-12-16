export class FAQResponse {
  public id: string;
  public productIds: string[];
  public question: string;
  public answer: string;

  constructor(obj?: any) {
    this.id = obj?.id || '';
    this.productIds = obj?.productIds || [];
    this.question = obj?.question || '';
    this.answer = obj?.answer || '';
  }
}

export interface CreateFAQ {
  productIds?: string[];
  question: string;
  answer: string;
}

export interface UpdateFAQ {
  faqId: string;
  productIds?: string[];
  question: string;
  answer: string;
}
