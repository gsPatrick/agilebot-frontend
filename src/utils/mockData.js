export const contacts = [
    {
        id: 1,
        name: 'Alice Smith',
        phone: '+1 (555) 123-4567',
        lastMessage: 'I am interested in the proposal.',
        isBotPaused: false,
        avatar: 'AS',
    },
    {
        id: 2,
        name: 'Bob Jones',
        phone: '+1 (555) 987-6543',
        lastMessage: 'Can you call me?',
        isBotPaused: true,
        avatar: 'BJ',
    },
    {
        id: 3,
        name: 'Charlie Brown',
        phone: '+1 (555) 555-5555',
        lastMessage: 'Thanks for the info.',
        isBotPaused: false,
        avatar: 'CB',
    },
];

export const messages = {
    1: [
        { id: 1, sender: 'them', text: 'Hi, I saw your ad.', timestamp: '10:00 AM' },
        { id: 2, sender: 'me', text: 'Hello! How can I help you today?', timestamp: '10:01 AM' },
        { id: 3, sender: 'them', text: 'I am interested in the proposal.', timestamp: '10:05 AM' },
    ],
    2: [
        { id: 1, sender: 'me', text: 'Hello Bob, checking in.', timestamp: 'Yesterday' },
        { id: 2, sender: 'them', text: 'Can you call me?', timestamp: 'Yesterday' },
    ],
    3: [
        { id: 1, sender: 'me', text: 'Here is the info you requested.', timestamp: '2 days ago' },
        { id: 2, sender: 'them', text: 'Thanks for the info.', timestamp: '2 days ago' },
    ],
};
