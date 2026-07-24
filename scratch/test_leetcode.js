const username = 'DeepakPandeyy';

const query = `
  query userPublicProfile($username: String!) {
    matchedUser(username: $username) {
      username
      submitStats: submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
      }
      profile {
        ranking
        userAvatar
        realName
      }
    }
  }
`;

fetch('https://leetcode.com/graphql', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  },
  body: JSON.stringify({ query, variables: { username } }),
})
.then(res => res.json())
.then(data => {
  console.log('RAW RESP:', JSON.stringify(data, null, 2));
})
.catch(err => console.error(err));
