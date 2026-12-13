import './About.css';

const SECTIONS = [
    {
        title: '어디서 가져오나요?',
        text: 'velog는 트렌딩 페이지를 직접 수집하고, dev.to는 공식 API로 인기 글을 가져옵니다.',
    },
    {
        title: '얼마나 자주 모으나요?',
        text: 'GitHub Actions가 하루 두 번(아침, 저녁) 자동으로 수집합니다. 같은 글이 며칠 동안 트렌딩에 있어도 한 번만 셉니다.',
    },
    {
        title: '태그는 어떻게 맞추나요?',
        text: '한글 태그는 영어로 바꾸고(리액트 → react), 표기 차이는 하나로 통일하며(Next.js → nextjs), 비슷한 한글 태그는 합칩니다(회고록 → 회고). discuss처럼 글 형식을 나타내는 dev.to 태그는 제외합니다.',
    },
    {
        title: '무엇을 저장하나요?',
        text: '제목, 작성자, 태그, 링크만 저장하고 본문은 저장하지 않습니다. 모든 글은 원문으로 연결되며, 요청 사이에 간격을 두고 User-Agent에 프로젝트 정보를 밝힙니다.',
    },
    {
        title: '점유율은 무엇인가요?',
        text: '선택한 기간에 수집한 글 중 그 태그가 붙은 글의 비율입니다. 사이트마다 따로 계산하기 때문에 글 수가 달라도 비교할 수 있습니다. 태그가 없는 글은 계산에서 제외하고, 한쪽에서 2개 이상의 글에 쓰인 태그만 그 사이트의 태그로 봅니다.',
    },
];

export default function About() {
    return (
        <div className="about">
            <section className="about__intro">
                <span className="about__eyebrow">데이터 소개</span>
                <h1 className="about__title">숫자는 어떻게 만들어질까</h1>
            </section>

            <div className="about__grid">
                {SECTIONS.map((section) => (
                    <section className="card" key={section.title}>
                        <h2 className="about__heading">{section.title}</h2>
                        <p className="about__text">{section.text}</p>
                    </section>
                ))}
            </div>
        </div>
    );
}
